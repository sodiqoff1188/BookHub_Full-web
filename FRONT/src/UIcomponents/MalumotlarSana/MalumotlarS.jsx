import { collection, doc, getDocs } from 'firebase/firestore'
import React, { useEffect, useRef, useState } from 'react'
import { db } from '../../firebase'
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import Slider from 'react-slick';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import './Malumotlar.css'

const MalumotlarS = () => {

    const [producting, setproducting] = useState([])
    const [loadings, setLoadings] = useState(true)
    const sliderReff = useRef(null)


    useEffect(() => {
        const fetchProducting = async () => {
            try {
                const productingCOllectionRef = collection(db, 'products')
                const productingSnapshot = await getDocs(productingCOllectionRef);
                const productingList = productingSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setproducting(productingList);
                setLoadings(false);
            } catch (error) {
                console.error("", error);
                setLoadings(false)
            }


        };
        fetchProducting()
    }, []);

    const settings = {
        dots: false,
        infinite: true,
        speed: 300,
        slidesToShow: 5,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 2000,
        arrows: false,
        responsive: [
            { breakpoint: 1200, settings: { slidesToShow: 4 } },
            { breakpoint: 1024, settings: { slidesToShow: 3 } },
            { breakpoint: 768, settings: { slidesToShow: 2 } },
            { breakpoint: 480, settings: { slidesToShow: 1 } },
        ]
    };

    if (loadings) {
        return <div className='Loading-state'></div>
    }

    return (
        <section className='malumotlar-section'>
            <div className="section-malumot-producting">
                <div className="slider-malumot-container">
                    <h2 className='slider-header-title'>Songgi Yangiliklar</h2>
                    <div className="slider-controls">
                        <button className='slider-arrow-button prev-arrow' onClick={() => sliderReff.current.slickPrev()}>
                            <FaChevronLeft />
                        </button>

                        <button className='slider-arrow-button next-arrrov' onClick={() => sliderReff.current.slickNext()}>
                            <FaChevronRight />
                        </button>
                    </div>
                </div>

                <div className="divider"></div>

                {producting.length > 0 ? (
                    <Slider {...settings} ref={sliderReff} className='product-container-malumotlar-slider'>
                        {producting.map(product => (
                            <div key={product.id} className="malumotlar-card-container">
                                <div className="malumotlar-card">
                                    <img src={product.imageUrl} alt={product.name} className='product-image' />
                                    <h3 className='pproduct-title'>{product.name}</h3>
                                    <p className='product-subtitle'>{}</p>
                                    <div className='product-price'>
                                        {product.originalPrice ? (
                                            <>
                                                <span className="current-price">
                                                    <h4>sotildi: 4ta</h4>
                                                    <h4>ijarada: 16ta</h4>
                                                </span>
                                                
                                            </>
                                        ) : (
                                            <span className="current-price">{}</span>
                                        )}
                                    </div>
                                    <div className="Recomendet-buttons-flex">
                                        16. 08. 2025-yil
                                    </div>
                                </div>
                            </div>
                        ))}
                    </Slider>
                ) : (
                    <p className="no-products"></p>
                )}
            </div>
        </section>
    )
}



export default MalumotlarS